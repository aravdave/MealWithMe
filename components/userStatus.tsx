"use client";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { Menu, MenuButton, MenuList, MenuItem, MenuDivider } from "@chakra-ui/react";

export default function UserStatus({ user }: any) {
  const userName = user?.name;
  const avatarURL = user?.image;
  const initials = userName ? userName.charAt(0).toUpperCase() : "?";

  return (
    <Menu>
      <MenuButton transition="all 0.2s">
        <div className="flex flex-row space-x-4">
          {avatarURL ? (
            <Image className="rounded-full" src={avatarURL} width={35} height={35} alt="profile image" />
          ) : (
            <div className="w-[35px] h-[35px] rounded-full bg-slate-700 flex items-center justify-center text-white text-sm font-medium">
              {initials}
            </div>
          )}
        </div>
      </MenuButton>
      <MenuList minW="0" w={"150px"} className="-mt-4">
        <div className="pl-3 text-lg">{userName}</div>
        <MenuItem onClick={() => signOut()}>Sign out</MenuItem>
      </MenuList>
    </Menu>
  );
}
