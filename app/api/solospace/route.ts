import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

const ensureReviewAttachmentsTable = () =>
  query({
    query: `CREATE TABLE IF NOT EXISTS review_attachments (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      review_id BIGINT UNSIGNED NOT NULL,
      image_url VARCHAR(2048) NOT NULL,
      UNIQUE KEY unique_review_attachment (review_id)
    )`,
  });

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    await ensureReviewAttachmentsTable();
    const [items, categories, users, reviews] = await Promise.all([
      query({
        query: `SELECT i.*, c.name AS category_name
                FROM items i
                LEFT JOIN categories c ON c.id = i.category_id
                ORDER BY i.id DESC`,
      }),
      query({ query: 'SELECT * FROM categories ORDER BY id' }),
      query({ query: 'SELECT id, name, email, role, created_at FROM users ORDER BY id DESC' }),
      query({
        query: `SELECT r.*, u.name AS user_name, a.image_url AS review_image_url
                FROM reviews r
                LEFT JOIN users u ON u.id = r.user_id
                LEFT JOIN review_attachments a ON a.review_id = r.id
                ORDER BY r.id DESC`,
      }),
    ]);

    let favorites: any[] = [];
    if (userId) {
      favorites = await query({
        query: 'SELECT item_id FROM favorites WHERE user_id = ?',
        values: [Number(userId)],
      }) as any[];
    }

    return NextResponse.json({ items, categories, users, reviews, favorites });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'login') {
      const loginEmail = String(body.email || '').trim().toLowerCase();
      const users = await query({
        query: 'SELECT * FROM users WHERE email = ? LIMIT 1',
        values: [loginEmail],
      }) as any[];
      const user = users[0];
      if (!user) {
        return NextResponse.json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 });
      }

      const storedPassword = String(user.password || '');
      const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(storedPassword);
      const passwordMatches = isBcryptHash
        ? await bcrypt.compare(body.password, storedPassword)
        : body.password === storedPassword;

      if (!passwordMatches) {
        return NextResponse.json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 });
      }

      if (!isBcryptHash) {
        const passwordHash = await bcrypt.hash(body.password, 10);
        await query({
          query: 'UPDATE users SET password = ? WHERE id = ?',
          values: [passwordHash, user.id],
        });
      }

      const { password, ...safeUser } = user;
      return NextResponse.json({ user: safeUser });
    }

    if (action === 'register') {
      const existing = await query({
        query: 'SELECT id FROM users WHERE email = ? LIMIT 1',
        values: [body.email],
      }) as any[];
      if (existing.length) {
        return NextResponse.json({ error: 'อีเมลนี้ถูกใช้แล้ว' }, { status: 409 });
      }
      const passwordHash = await bcrypt.hash(body.password, 10);
      await query({
        query: 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        values: [body.name, body.email, passwordHash, 'member'],
      });
      return NextResponse.json({ success: true });
    }

    if (action === 'toggle_favorite') {
      const existing = await query({
        query: 'SELECT id FROM favorites WHERE user_id = ? AND item_id = ? LIMIT 1',
        values: [body.userId, body.itemId],
      }) as any[];
      if (existing.length) {
        await query({
          query: 'DELETE FROM favorites WHERE user_id = ? AND item_id = ?',
          values: [body.userId, body.itemId],
        });
      } else {
        await query({
          query: 'INSERT INTO favorites (user_id, item_id) VALUES (?, ?)',
          values: [body.userId, body.itemId],
        });
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'add_review') {
      await ensureReviewAttachmentsTable();
      const result = await query({
        query: 'INSERT INTO reviews (user_id, item_id, rating, comment) VALUES (?, ?, ?, ?)',
        values: [body.userId, body.itemId, body.rating, body.comment || ''],
      }) as { insertId: number };
      if (body.image_url) {
        await query({
          query: 'INSERT INTO review_attachments (review_id, image_url) VALUES (?, ?)',
          values: [result.insertId, body.image_url],
        });
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'delete_review') {
      await query({
        query: 'DELETE FROM review_attachments WHERE review_id = ?',
        values: [body.reviewId],
      });
      await query({ query: 'DELETE FROM reviews WHERE id = ?', values: [body.reviewId] });
      return NextResponse.json({ success: true });
    }

    if (action === 'add_item') {
      await query({
        query: `INSERT INTO items
          (category_id, title, description, tag, price, peace_level, solo_feature, shared_by, image_url)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        values: [
          body.category_id,
          body.title,
          body.description,
          body.tag,
          body.price,
          body.peace_level,
          body.solo_feature,
          body.shared_by,
          body.image_url,
        ],
      });
      return NextResponse.json({ success: true });
    }

    if (action === 'update_item') {
      await query({
        query: `UPDATE items SET category_id = ?, title = ?, description = ?, tag = ?, price = ?,
          peace_level = ?, solo_feature = ?, shared_by = ?, image_url = ? WHERE id = ?`,
        values: [
          body.category_id,
          body.title,
          body.description,
          body.tag,
          body.price,
          body.peace_level,
          body.solo_feature,
          body.shared_by,
          body.image_url,
          body.id,
        ],
      });
      return NextResponse.json({ success: true });
    }

    if (action === 'delete_item') {
      await query({ query: 'DELETE FROM items WHERE id = ?', values: [body.itemId] });
      return NextResponse.json({ success: true });
    }

    if (action === 'update_user') {
      if (body.newPassword) {
        const passwordHash = await bcrypt.hash(body.newPassword, 10);
        await query({
          query: 'UPDATE users SET name = ?, email = ?, role = ?, password = ? WHERE id = ?',
          values: [body.name, body.email, body.role, passwordHash, body.targetUserId],
        });
      } else {
        await query({
          query: 'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
          values: [body.name, body.email, body.role, body.targetUserId],
        });
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'delete_user') {
      await query({ query: 'DELETE FROM users WHERE id = ?', values: [body.targetUserId] });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'ไม่รู้จัก action ที่ร้องขอ' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
