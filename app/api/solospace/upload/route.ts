import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

const maxImageSize = 5 * 1024 * 1024;
const allowedTypes = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
]);

function matchesImageType(bytes: Uint8Array, contentType: string) {
  if (contentType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (contentType === 'image/gif') {
    return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
  }
  if (contentType === 'image/webp') {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'รูปแบบข้อมูลอัปโหลดไม่ถูกต้อง' }, { status: 400 });
  }

  const image = formData.get('image');
  if (!(image instanceof File)) {
    return NextResponse.json({ error: 'กรุณาเลือกไฟล์รูปภาพ' }, { status: 400 });
  }
  if (image.size === 0 || image.size > maxImageSize) {
    return NextResponse.json({ error: 'ไฟล์รูปต้องมีขนาดไม่เกิน 5 MB' }, { status: 400 });
  }

  const extension = allowedTypes.get(image.type);
  if (!extension) {
    return NextResponse.json(
      { error: 'รองรับเฉพาะไฟล์ JPG, PNG, WEBP และ GIF' },
      { status: 415 }
    );
  }

  const bytes = new Uint8Array(await image.arrayBuffer());
  if (!matchesImageType(bytes, image.type)) {
    return NextResponse.json({ error: 'ชนิดไฟล์รูปภาพไม่ถูกต้อง' }, { status: 415 });
  }

  const filename = `${randomUUID()}.${extension}`;
  const uploadDirectory = path.join(process.cwd(), 'public', 'uploads');
  try {
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, filename), bytes, { flag: 'wx' });
  } catch (error) {
    console.error('Failed to store uploaded image:', error);
    return NextResponse.json({ error: 'บันทึกไฟล์รูปไม่สำเร็จ' }, { status: 500 });
  }

  return NextResponse.json({ imageUrl: `/uploads/${filename}` });
}
