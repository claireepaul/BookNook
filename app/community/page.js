import ComingSoon from "@/components/ComingSoon";
import { ChatIcon } from "@/components/icons";

export const metadata = { title: "Community & Reviews" };

export default function Page() {
  return (
    <ComingSoon
      title="Community & Reviews"
      description="Read and write reviews, and see what other readers are enjoying."
      Icon={ChatIcon}
    />
  );
}
