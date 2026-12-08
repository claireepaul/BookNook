import ComingSoon from "@/components/ComingSoon";
import { TargetIcon } from "@/components/icons";

export const metadata = { title: "Reading Goals" };

export default function Page() {
  return (
    <ComingSoon
      title="Reading Goals"
      description="Set a yearly reading goal and track your progress book by book."
      Icon={TargetIcon}
    />
  );
}
