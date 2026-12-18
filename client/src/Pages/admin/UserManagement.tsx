import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { useGetAllUsersQuery } from "@/store/slices/userApi";
import type { User } from "@/types/user";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Loader from "@/components/Loader";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface UserTableProps {
  users: User[];
  caption: string;
  emptyMessage: string;
}

function UserTable({ users, caption, emptyMessage }: UserTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <Table>
        <TableCaption>{caption}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="text-center">Role</TableHead>
            <TableHead className="text-right">Joined</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="h-24 text-center text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow key={user._id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-8">
                      <AvatarImage src={user.avatar?.[0]?.url ?? ""} alt="" />
                      <AvatarFallback>
                        {user.username?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{user.username}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {user.email}
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={user.role === "admin" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell className="text-right text-sm text-muted-foreground">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : "—"}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function UserManagement() {
  const { data: users = [], isLoading, isError } = useGetAllUsersQuery();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter(
      (user) =>
        user.username?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term),
    );
  }, [users, query]);

  const customers = filtered.filter((user) => user.role !== "admin");
  const admins = filtered.filter((user) => user.role === "admin");

  if (isLoading) return <Loader label="Loading users" />;

  if (isError) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
        <p className="font-medium">We couldn't load users.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        title="Users"
        description={`${users.length} registered account${users.length === 1 ? "" : "s"}`}
        action={
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="user-search" className="sr-only">
              Search users
            </label>
            <Input
              id="user-search"
              placeholder="Search by name or email"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-9 pl-9"
            />
          </div>
        }
      />

      {users.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
          <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <Users className="size-6" aria-hidden="true" />
          </span>
          <p className="font-medium">No users yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Registered customers will appear here.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
          <p className="font-medium">No users match "{query}".</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different name or email.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          <section aria-labelledby="customers-heading">
            <div className="mb-3 flex items-center gap-2">
              <h2 id="customers-heading" className="text-lg font-semibold">
                Customers
              </h2>
              <Badge variant="secondary">{customers.length}</Badge>
            </div>
            <UserTable
              users={customers}
              caption="Customer accounts"
              emptyMessage={
                query
                  ? `No customers match "${query}".`
                  : "No customer accounts yet."
              }
            />
          </section>

          <section aria-labelledby="admins-heading">
            <div className="mb-3 flex items-center gap-2">
              <h2 id="admins-heading" className="text-lg font-semibold">
                Admins
              </h2>
              <Badge>{admins.length}</Badge>
            </div>
            <UserTable
              users={admins}
              caption="Administrator accounts"
              emptyMessage={
                query
                  ? `No admins match "${query}".`
                  : "No administrator accounts yet."
              }
            />
          </section>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
