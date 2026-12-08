<<<<<<< HEAD
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  redirect(profile ? "/dashboard" : "/survey");
}
=======
/*import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const profile = await prisma.profile.findUnique({ where: { id: "singleton" } });
  redirect(profile ? "/dashboard" : "/survey");
}
*/



let sales = 123_456789
let course  = 'TypeScript';
let is_published = true;
let level;


let numbers = [];

const [profile, logs] = await Promise.all([
  prisma.profile.findUnique({ where: { id: "singleton" } }),
  prisma.weightLog.findMany({ orderBy: { loggedAt: "asc" }, take: 90 }),
]);
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
