"use client";

import { Card, CardHeader, CardTitle, Button, Input } from "@nexus/ui";
import { useForm } from "react-hook-form";

interface ClinicForm { clinicName: string; address: string; phone: string; email: string; timezone: string }

export default function ClinicAdminSettingsPage() {
  const { register, handleSubmit } = useForm<ClinicForm>({
    defaultValues: { clinicName: "Green Valley Medical Center", address: "123 Medical Blvd, San Francisco, CA 94102", phone: "+1 (415) 555-0100", email: "admin@greenvalleymc.com", timezone: "America/Los_Angeles" },
  });

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Clinic Settings</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Manage your clinic information and preferences</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Clinic Information</CardTitle></CardHeader>
        <form onSubmit={handleSubmit(() => {})} className="flex flex-col gap-4 mt-2">
          <Input label="Clinic Name"  {...register("clinicName")} />
          <Input label="Address"      {...register("address")} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Phone"      {...register("phone")} />
            <Input label="Email"      type="email" {...register("email")} />
          </div>
          <Input label="Timezone"     {...register("timezone")} />
          <Button type="submit" className="w-fit">Save Changes</Button>
        </form>
      </Card>

      <Card>
        <CardHeader><CardTitle>Working Hours</CardTitle></CardHeader>
        <div className="flex flex-col gap-2.5 mt-3">
          {[["Monday – Friday", "9:00 AM – 6:00 PM", true], ["Saturday", "9:00 AM – 1:00 PM", true], ["Sunday", "Closed", false]].map(([day, hours, open]) => (
            <div key={day as string} className="flex items-center justify-between rounded-xl p-3.5"
              style={{ background: "var(--color-bg)", border: "1px solid color-mix(in srgb, var(--color-border) 45%, transparent)" }}>
              <div>
                <p className="text-sm font-medium text-[var(--color-fg)]">{day as string}</p>
                <p className="text-xs text-[var(--color-muted)]">{hours as string}</p>
              </div>
              <span className="text-xs font-semibold rounded-full px-2 py-0.5" style={{ background: open ? "color-mix(in srgb, #10b981 12%, transparent)" : "color-mix(in srgb, var(--color-border) 45%, transparent)", color: open ? "#10b981" : "var(--color-muted)" }}>
                {open ? "Open" : "Closed"}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
