-- Signed-in users could not insert or rename organizations: the search-field
-- trigger calls private.immutable_unaccent, which is deliberately not
-- executable by app roles, and the trigger ran as the invoking user. Running
-- the trigger function as its owner keeps the helper private. The function
-- already pins search_path to '' and only touches the NEW row.
ALTER FUNCTION "private"."set_directory_search_fields"() SECURITY DEFINER;
