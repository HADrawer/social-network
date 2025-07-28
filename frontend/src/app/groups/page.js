"use client";

import GroupPage from './GroupPage';
import {useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function GroupsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

    useEffect(() => {
          async function checkSession() {
            try {
              const res = await fetch("http://localhost:8080/api/check-session", {
                credentials: "include",
              });
          const data = await res.json();
  
              if (data.authenticated == false) {
                router.push("/auth");
              }else {
                setLoading(false);
              }
            } catch (error) {
              console.error("Session check failed:", error);
              router.push("/auth");
            }
          }
      
          checkSession();
        }, [router]);
  
  
        if (loading) {
    return <div>Loading...</div>; 
  }
  
  return (
    <div>
      <GroupPage />
    </div>
  );
}
