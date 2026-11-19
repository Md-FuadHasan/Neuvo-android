import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const packageName =
    process.env.ANDROID_PACKAGE_NAME?.trim() || 'com.rubaiyatit.neuvopay';

  const rawFingerprints = process.env.ANDROID_SHA256_CERT_FINGERPRINTS?.trim() || '';
  const fingerprints = rawFingerprints
    .split(',')
    .map((fp) => fp.trim())
    .filter(Boolean);

  const assetLinks = [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: packageName,
        sha256_cert_fingerprints:
          fingerprints.length > 0
            ? fingerprints
            : ['REPLACE_WITH_YOUR_PLAY_APP_SIGNING_SHA256_FINGERPRINT'],
      },
    },
  ];

  return NextResponse.json(assetLinks, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
