-- Allow public_directory_entries to call the deterministic coordinate
-- projection function when evaluated for public REST callers.

grant execute on function private.project_public_coordinate(double precision, text)
to anon, authenticated;
