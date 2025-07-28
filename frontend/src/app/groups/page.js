"use client";

import GroupPage from './GroupPage';
import {useRouter } from "next/navigation";
import { useEffect } from "react";

export default function GroupsPage() {
    const router = useRouter();

    useEffect(() => {
          async function checkSession() {
            try {
              const res = await fetch("http://localhost:8080/api/check-session", {
                credentials: "include",
              });
          const data = await res.json();
  
              if (data.authenticated == false) {
                router.push("/auth");
              }
            } catch (error) {
              console.error("Session check failed:", error);
              router.push("/auth");
            }
          }
      
          checkSession();
        }, [router]);
  
        
  
  return (
    <div>
      <GroupPage />
    </div>
  );
}
