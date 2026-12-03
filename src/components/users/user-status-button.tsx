
"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Power } from "lucide-react";

import {
  toggleUserStatus,
  type ToggleUserStatusState,
} from "@/actions/toggle-user-status";

const initialState: ToggleUserStatusState = {
  success: false,
  message: "",
};

type UserStatusButtonProps = {
  userId: string;
  isActive: boolean;
  isCurrentUser: boolean;
};

export function UserStatusButton({
  userId,
  isActive,
  isCurrentUser,
}: UserStatusButtonProps) {
  const router = useRouter();

  const [state, formAction, pending] = useActionState(
    toggleUserStatus,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.message);
      router.refresh();
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [state, router]);

  if (isCurrentUser) {
    return (
      <span className="text-xs text-slate-400">
        Sua conta
      </span>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="userId" value={userId} />

      <input
        type="hidden"
        name="isActive"
        value={String(!isActive)}
      />

      <button
        type="submit"
        disabled={pending}
        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
          isActive
            ? "bg-red-50 text-red-600 hover:bg-red-100"
            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
        }`}
      >
        <Power size={14} />

        {pending
          ? "Salvando..."
          : isActive
            ? "Desativar"
            : "Reativar"}
      </button>
    </form>
  );
}
