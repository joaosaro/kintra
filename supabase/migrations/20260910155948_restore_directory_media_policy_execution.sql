-- The directory split moved submission media authorization behind this
-- security-definer helper. Storage and photo-table RLS policies execute as
-- authenticated users, so those users need permission to evaluate the helper.
-- Without it, Storage rejects every contributor upload before writing a file.

grant execute on function private.directory_entry_exists_for_photo(uuid, uuid)
to authenticated;
