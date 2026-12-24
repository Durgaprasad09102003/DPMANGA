import { isAdmin } from "@/server/auth/session";
import Dashboard from "./_components/Dashboard";
import Login from "./_components/Login";
import styles from "./admin.module.css";

export default async function AdminPage() {
  return (
    <main className={styles.admin}>
      {(await isAdmin()) ? <Dashboard /> : <Login />}
    </main>
  );
}
