import ComingSoon from "@/components/ComingSoon";
import { ShelfIcon } from "@/components/icons";

export const metadata = { title: "My Bookshelf" };

export default function Page() {
  return (
    <ComingSoon
      title="My Bookshelf"
      description="Organize your books into Want to Read, Currently Reading and Finished shelves."
      Icon={ShelfIcon}
    />
  );
}
