import ExcelJS from 'exceljs';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/require-admin';
import { logActivity } from '@/lib/database/mutations';
import { ApiError, apiFailure, ensureConfigured } from '@/lib/http';

const statusFilterSchema = z.enum(['unread', 'read', 'resolved']);

/** Guard against spreadsheet formula injection on untrusted contact form input. */
function safeCell(value: string | null | undefined): string {
  const text = value ?? '';
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

export async function GET(request: Request) {
  try {
    ensureConfigured();
    const { supabase, user } = await requireAdminApi();

    const { searchParams } = new URL(request.url);
    const rawStatus = searchParams.get('status');
    const statusFilter = rawStatus && rawStatus !== 'all' ? statusFilterSchema.parse(rawStatus) : null;

    let query = supabase
      .from('contact_messages')
      .select('id,name,email,subject,message,status,created_at')
      .order('created_at', { ascending: false });

    if (statusFilter) {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) throw new ApiError(500, 'Enquiries could not be exported. Please try again.');

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'RADAR Centre Admin';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Enquiries', {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    sheet.columns = [
      { header: 'Name', key: 'name', width: 24 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Subject', key: 'subject', width: 34 },
      { header: 'Message', key: 'message', width: 52 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Received At', key: 'created_at', width: 24 },
      { header: 'ID', key: 'id', width: 38 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true };

    for (const row of data ?? []) {
      const added = sheet.addRow({
        name: safeCell(row.name),
        email: safeCell(row.email),
        subject: safeCell(row.subject),
        message: safeCell(row.message),
        status: row.status,
        created_at: row.created_at ? new Date(row.created_at).toISOString() : '',
        id: row.id,
      });
      added.getCell('message').alignment = { wrapText: true, vertical: 'top' };
    }

    const buffer = await workbook.xlsx.writeBuffer();
    await logActivity(supabase, user.id ?? null, 'enquiry.export', 'contact_messages', null);

    const dateStamp = new Date().toISOString().slice(0, 10);
    const suffix = statusFilter ? `-${statusFilter}` : '';

    return new Response(Buffer.from(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="radar-enquiries${suffix}-${dateStamp}.xlsx"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (cause) {
    return apiFailure(cause);
  }
}
