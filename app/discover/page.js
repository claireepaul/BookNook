import ComingSoon from "@/components/ComingSoon";
import { SearchIcon } from "@/components/icons";

export const metadata = { title: "Discover Books" };

export default function Page() {
  return (
    <ComingSoon
      title="Discover Books"
      description="Search and browse books by genre, mood and popularity to find your next great read."
      Icon={SearchIcon}
    />
  );
}
