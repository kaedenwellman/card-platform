import { auth } from "@clerk/nextjs/server";
import { issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { MAX_PHOTO_BYTES, MAX_RESUME_BYTES } from "@/lib/limits";
import { accessibleProject, portalViewer } from "@/lib/portal";
import { MAX_PORTAL_FILE_BYTES, PORTAL_FILE_TYPES } from "@/lib/portal-shared";

const RULES = [
  {
    folder: "resumes",
    allowedContentTypes: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maximumSizeInBytes: MAX_RESUME_BYTES,
  },
  { folder: "uploads", allowedContentTypes: ["image/jpeg", "image/png", "image/webp"], maximumSizeInBytes: MAX_PHOTO_BYTES },
];

// Presigns browser uploads straight to Vercel Blob (Vercel caps request bodies at ~4.5 MB, below our
// file limits). Presigned uploads work with either Blob credential: the store's OIDC connection
// (BLOB_STORE_ID) or a BLOB_READ_WRITE_TOKEN. Each URL is scoped to one path in the user's folder.
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Sign in first." }, { status: 401 });

  const body = (await request.json()) as HandleUploadPresignedBody;
  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => {
        if (pathname.includes("..")) throw new Error("Invalid upload path");
        let rule = RULES.find((r) => pathname.startsWith(`${r.folder}/${userId}/`));
        // Client-portal photos and videos: portal/{projectId}/{random}.{ext}, for people on that project.
        const portal = pathname.match(/^portal\/([0-9a-f-]{36})\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/);
        if (portal) {
          if (!(await accessibleProject(portal[1]))) throw new Error("You can't upload to this project");
          rule = { folder: "portal", allowedContentTypes: PORTAL_FILE_TYPES, maximumSizeInBytes: MAX_PORTAL_FILE_BYTES };
        }
        // Kaeden's own files: admin/{random}.{ext} or admin/{projectId}/{random}.{ext}, admins only.
        if (/^admin\/(?:[0-9a-f-]{36}\/)?[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(pathname)) {
          if (!(await portalViewer())?.isAdmin) throw new Error("Admins only");
          rule = { folder: "admin", allowedContentTypes: PORTAL_FILE_TYPES, maximumSizeInBytes: MAX_PORTAL_FILE_BYTES };
        }
        if (!rule) throw new Error("Invalid upload path");
        const limits = { allowedContentTypes: rule.allowedContentTypes, maximumSizeInBytes: rule.maximumSizeInBytes };
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          validUntil: Date.now() + 10 * 60 * 1000,
          ...limits,
        });
        // The browser picks a random path, so no suffix: the final path stays inside the token's scope.
        return { token, urlOptions: limits };
      },
    });
    return Response.json(result);
  } catch (error) {
    console.error("Upload presign failed", error);
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
