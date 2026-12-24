import * as styles from "./profile-settings.css";

type ProfileAvatarProps = {
  name: string;
  size?: keyof typeof styles.avatarSizes;
  src: string | null;
};

export function ProfileAvatar({ name, size = "lg", src }: ProfileAvatarProps) {
  const className = `${styles.avatar} ${styles.avatarSizes[size]}`;

  return src ? (
    <img data-replay="hide" className={className} src={src} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span data-replay="hide" className={className} aria-hidden="true">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
