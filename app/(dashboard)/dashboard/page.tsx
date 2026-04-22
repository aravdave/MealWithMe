import { Availability } from "@/components/availability";
import { PageHeader } from "@/components/pageHeader";
import { WeeklyCalendar } from "@/components/weeklyCalendar";

export default function Page() {
  return (
    <div className="space-y-6 px-2">
      <PageHeader heading="Status" text="See when your friends are having dinner and share your plans with them.">
        <Availability />
      </PageHeader>
      <WeeklyCalendar />
    </div>
  );
}
