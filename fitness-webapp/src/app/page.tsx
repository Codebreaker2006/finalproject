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
