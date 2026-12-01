import type { ListingOwnerType } from "../../types/propertyTypes";
import type { UserType } from "../../types/userTypes";
import Button from "./forms/Button";

type UserInfoProps = {
  user: UserType | ListingOwnerType;
  agreementsCount?: number;
  reviewsCount?: number;
};

function getAvatarUrl(avatar: UserInfoProps["user"]["avatar"]): string | null {
  if (typeof avatar === "string") return avatar || null;
  if (Array.isArray(avatar)) return avatar.at(-1)?.img ?? null;
  return null;
}

function UserInfo({
  user,
  agreementsCount = 5,
  reviewsCount = 5,
}: UserInfoProps) {
  const avatarUrl = getAvatarUrl(user.avatar);
  const memberSince = new Date(user.created).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const stats = [
    { label: "Listings", value: user.listings.length },
    { label: "Agreements", value: agreementsCount },
    { label: "Reviews", value: reviewsCount },
  ];

  return (
    <section
      aria-label="User information"
      className="mt-5 flex flex-col items-center gap-5 border-t border-gray-200 pt-5 dark:border-slate-700 md:flex-row md:items-center md:justify-center"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              alt={`${user.name} ${user.second_name}`}
              className="size-16 shrink-0 rounded-full object-cover"
              src={avatarUrl}
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#d8dee7] text-xl font-semibold text-[#16324f] dark:bg-slate-700 dark:text-white"
            >
              {user.name[0]?.toUpperCase()}
              {user.second_name[0]?.toUpperCase()}
            </span>
          )}
          <div>
            <h2 className="text-lg font-semibold text-[#16324f] dark:text-white">
              {user.name} {user.second_name}
            </h2>
            <p className="text-sm text-[#6b7280] dark:text-slate-300">
              Member since {memberSince}
            </p>
          </div>
        </div>
        <dl className="flex gap-6 text-center sm:border-l sm:border-gray-200 sm:pl-6 sm:dark:border-slate-700">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dd className="text-xl font-semibold text-[#16324f] dark:text-white">
                {value}
              </dd>
              <dt className="text-xs text-[#6b7280] dark:text-slate-400">
                {label}
              </dt>
            </div>
          ))}
        </dl>
      </div>

      <Button
        className="rounded-lg px-4 py-2.5 disabled:pointer-events-none disabled:opacity-50 md:self-auto"
        disabled
        type="button"
        variant="primary"
      >
        Send a message to owner
      </Button>
    </section>
  );
}

export default UserInfo;
