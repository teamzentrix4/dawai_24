import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Mail, MessageSquareText, Phone, UserRound } from "lucide-react";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EnquiryDetails({ params }) {
  const { id } = await params;
  const enquiry = await db.contactInquiry.findUnique({ where: { id } });
  if (!enquiry) notFound();

  const details = [
    [UserRound, "Customer name", enquiry.name],
    [Mail, "Email address", enquiry.email],
    [Phone, "Phone number", enquiry.phone || "Not provided"],
    [CalendarDays, "Submitted", enquiry.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })],
  ];

  return <section className="mx-auto max-w-5xl">
    <Link href="/admin/support" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to enquiries</Link>
    <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Customer enquiry</p>
        <h1 className="mt-1 text-3xl font-extrabold">{enquiry.name}</h1>
        <p className="mt-1 text-sm text-slate-500">Complete contact-form submission details.</p>
      </div>
      <span className="w-fit rounded-full bg-violet-50 px-3 py-1.5 text-sm font-bold text-[#7b2cbf]">{enquiry.status}</span>
    </div>

    <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-violet-50 text-[#7b2cbf]"><MessageSquareText size={20}/></span><h2 className="text-lg font-extrabold">Customer message</h2></div>
        <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{enquiry.message}</p>
      </article>
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">Contact details</h2>
        <div className="mt-4 space-y-3">{details.map(([Icon, label, value]) => <div key={label} className="flex gap-3 rounded-xl bg-slate-50 p-3">
          <Icon size={18} className="mt-0.5 shrink-0 text-[#7b2cbf]"/><div className="min-w-0"><p className="text-xs text-slate-500">{label}</p><p className="mt-0.5 break-words text-sm font-semibold">{value}</p></div>
        </div>)}</div>
      </aside>
    </div>
  </section>;
}
