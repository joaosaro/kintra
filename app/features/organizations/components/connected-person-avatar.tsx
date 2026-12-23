export type ConnectedPersonAvatarProps = {
  avatarUrl: string | null;
  className?: string;
  displayName: string;
};

function initialsFromName(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ConnectedPersonAvatar({
  avatarUrl,
  className,
  displayName,
}: ConnectedPersonAvatarProps) {
  return (
    <span data-replay="hide" className={className} aria-hidden="true">
      {avatarUrl ? (
        <img src={avatarUrl} alt="" referrerPolicy="no-referrer" />
      ) : (
        initialsFromName(displayName)
      )}
    </span>
  );
}
