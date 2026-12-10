import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownMenuItem,
} from "./ui/Dropdown.tsx";
import { signOut } from "auth-astro/client";

export default function HeaderUserDropdown({
  username,
}: {
  username?: string | null;
}) {
  const handleSelect = (val: string | number) => {
    switch (val) {
      case "logout":
        signOut();
        break;
      default:
        console.log(val);
    }
  };

  return (
    <Dropdown>
      <DropdownTrigger class="text-sm text-ink-2 hover:text-ink">
        {username}
      </DropdownTrigger>
      <DropdownMenu>
        <DropdownMenuItem value="logout" onSelect={handleSelect}>
          退出登录
        </DropdownMenuItem>
      </DropdownMenu>
    </Dropdown>
  );
}
