"use client";
import {useSearchParams, useRouter } from "next/navigation";
import { useState,useEffect, Suspense } from "react";
import { FetchUserByID } from "../utils/FetchUserByID";
import { FetchPostsByUserID } from "../utils/FetchPostsByUserID";
import { FetchUserIDbySession } from "../utils/FetchUserIDbySession";
import Link from "next/link";
import "../styles/Profile.css";
import { useWebSocket } from "../contexts/WebSocketContext";

function ProfilePageContent(){

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(null);
    const [profileData, setProfileData] = useState(null);
const [loading, setLoading] = useState(true);
  const [currentUserID ,setCurrentUser] = useState([])
    const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { socket } = useWebSocket();

  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [followersList, setFollowersList] = useState([]);
  const [followingList, setFollowingList] = useState([]);

     useEffect(() => {
        async function checkSession() {
          try {
            const res = await fetch("http://localhost:8080/api/check-session", {
              credentials: "include",
            });
        const data = await res.json();

            if (data.authenticated == false) {
              router.push("/auth");
            }else{
               setLoading(false);
            }
          } catch (error) {
            console.error("Session check failed:", error);
            router.push("/auth");
          }
        }
    
        checkSession();
      }, [router]);

       useEffect(() => {
          async function fetchSession() {
            try {
              const data = await FetchUserIDbySession();
              setCurrentUser(data.UserID);
            } catch (e) {
              console.error("Failed to load user data:", e);
              if (e.message.includes("401")) {
              } else {
                console.error("Error loading session:", e);
              }
            } 
          }
          fetchSession();
        }, []);


        

      useEffect(() => {
        async function fetchData() {
          try{
            if (id){
              const data = await FetchUserByID(id);
              setUser(data);
            }

          }catch(e){
            console.error("Failed to load user data:", e);
          }
          
        }
        fetchData();
      },[id]);

       useEffect(() => {
        async function fetchPosts() {
          
          try{
            if (id){
              const data = await FetchPostsByUserID(id);
              console.log("Fetched Posts:", data.Posts);
              setPosts(data.Posts);

              
         
            }

          }catch(e){
            console.error("Failed to load user data:", e);
          }
          
        }
        fetchPosts();
      },[id]);

      useEffect(() => {
        async function fetchFollowStatus() {
          if (!currentUserID || !id || currentUserID === id) return;
          const res = await fetch(
             `http://localhost:8080/api/follow-status?follower_id=${currentUserID}&following_id=${id}`,
             {
                method: "GET",
              headers: {
                "Content-Type": "application/json",
              },
             }
          );
          const data = await res.json();
          setIsFollowing(data.status);
        }
        fetchFollowStatus();

      }, [currentUserID, id ]);

      async function handleFollowClick() {
        
        if (isFollowing === "accepted"){
          
          const res = await fetch("http://localhost:8080/api/unfollow",{
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
              follower_id: currentUserID,
              following_id: id,
            }),
          });
          if (res.ok){
            setIsFollowing(null);
          }
        }else if (user.User.is_public == 0) {
            const data = await FetchUserIDbySession();
            const userID = data.UserID;
            console.log("WebSocket connected! User ID:", userID);

            const request = {
              type: "sendFollowRequest",
              follower_id: currentUserID,
              following_id: id,
              is_public: "0",
              userID: parseInt(userID),
            };
            console.table(request);
            socket.send(JSON.stringify(request));
          
          setIsFollowing("requested");
        } else {
          const res = await fetch("http://localhost:8080/api/follow", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              follower_id: currentUserID,
              following_id: id,
              is_public: user?.User?.is_public === "1" ? "1" : "0",
            }),
          });

          if (res.ok) {
            setIsFollowing(
              user?.User?.is_public == 1 ? "accepted" : "requested"
            );
          }
        }
      }

      useEffect(() => {
          async function fetchCounts() {
            if (!id) return;
            
            const followersRes = await fetch(`http://localhost:8080/api/followers?user_id=${id}`);
            const followers = await followersRes.json();
            setFollowersCount(Array.isArray(followers.Users) ? followers.Users.length : 0);

            const followingRes = await fetch(`http://localhost:8080/api/following?user_id=${id}`);
            const following = await followingRes.json();
            setFollowingCount(Array.isArray(following.Users) ? following.Users.length : 0);
          }

          fetchCounts();
        }, [id, isFollowing]);



      async function loadFollowers() {
      if (user.User.is_public === "0" && isFollowing !== "accepted" && user.User.id !== currentUserID) {
          return;
        }

      try {
          const res = await fetch(`http://localhost:8080/api/followers?user_id=${id}`);
          const data = await res.json();
          setFollowersList(data.Users);
          setShowFollowersModal(true);
        } catch (e) {
          console.error("Failed to fetch followers:", e);
        }
      }

      async function loadFollowing() {
        if (user.User.is_public === "0" && isFollowing !== "accepted" && user.User.id !== currentUserID) {
          return;
        }

        try {
          const res = await fetch(`http://localhost:8080/api/following?user_id=${id}`);
          const data = await res.json();
          setFollowingList(data.Users);
          setShowFollowingModal(true);
        } catch (e) {
          console.error("Failed to fetch following:", e);
        }
      }

      useEffect(() => {
    setShowFollowersModal(false);
    setShowFollowingModal(false);
  }, [id]);

   if (loading) {
    return <div>Loading...</div>; 
  }

     return (
       <div className="container">
         {user ? (
           <>
             <div className="profileHeader">
               <img
                 src={`http://localhost:8080/Image/Users/${user.User.avatar}`}
                 alt="User Avatar"
                 className="avatar"
               />
               <div className="userInfo">
                 <h2>
                   {user.User.nickname}
                   <span>
                     {user.User.first_name} {user.User.last_name}
                   </span>
                 </h2>
                 <p>{user.User.about_me}</p>
                <div className="AccountPrivecy">Account Privacy:{" "} 
                 {user.User.is_public == "0" ? "Private" : "Public"}
                 </div>
               </div>
             </div>

             <div className="stats">
               <div className="statItem">
                 <strong>{Array.isArray(posts) ? posts.length : 0}</strong>
                 <span>Posts</span>
               </div>
               <div className="statItem" onClick={loadFollowers} style={{ cursor: "pointer" }}>
                 <strong style={{ cursor: "pointer" }}>{followersCount}</strong>
                 <span>Followers</span>
               </div>
               
               <div className="statItem"  onClick={loadFollowing} style={{ cursor: "pointer" }}>
                 <strong style={{ cursor: "pointer" }}>{followingCount}</strong>
                 <span>Following</span>
               </div>
               {user.User.id === currentUserID && (
                 <Link href={`/Profile/EditProfile?id=${user.User.id}`}>
                   <button className="editButton">Edit Profile</button>
                 </Link>
               )}
               {user.User.id !== currentUserID && (
                 <button
                   className="editButton"
                   style={{
                     backgroundColor:
                       isFollowing === "accepted"
                         ? "#28a745"
                         : isFollowing === "requested"
                         ? "#ffc107"
                         : "#0070f3",
                     cursor: "pointer",
                     marginLeft: "10px",
                   }}
                   onClick={handleFollowClick}
                   disabled={isFollowing === "requested"}
                 >
                   {isFollowing === "accepted"
                     ? "Followed"
                     : isFollowing === "requested"
                     ? "Requested"
                     : "Follow"}
                 </button>
               )}
             </div>
             {user.User.is_public == 0 && user.User.id !== currentUserID && isFollowing !== "accepted"  ? (
               <p>This account is private.</p>
             ) : (
               <div className="postsSection">
                 <h3>Posts</h3>
                 {Array.isArray(posts) && posts.length > 0 ? (
                   posts.map((post) => (
                     <Link href={`/ViewPost?id=${post.ID}`} key={post.ID}>
                       <div className="postCard">
                         <div className="postHeader">
                           <span>
                             {user.User.nickname ||
                               `${user.User.first_name} ${user.User.last_name}`}
                           </span>
                           <span>
                             {new Date(post.CreatedAt).toLocaleString()}
                           </span>
                         </div>

                         <p
                           style={{
                             marginBottom: post.image_file ? "10px" : "0",
                           }}
                         >
                           {post.content}
                         </p>

                         {post.image_file && post.image_file.trim() !== "" && (
                           <img
                             src={`http://localhost:8080/Image/Posts/${post.image_file}`}
                             onError={(e) => {
                               e.target.onerror = null;
                               e.target.src =
                                 "http://localhost:8080/Image/Posts/images_notfound.png";
                             }}
                             alt="Post image"
                             className="postImage"
                           />
                         )}
                       </div>
                     </Link>
                     
                   ))
                 ) : (
                   <p>No posts yet.</p>
                 )}
               </div>
             )}
           </>
         ) : (
           <p>User Not Found</p>
         )}
          {showFollowersModal && (
      <div className="modalOverlay" onClick={() => setShowFollowersModal(false)}>
        <div className="modalContent" onClick={(e) => e.stopPropagation()}>
          <h3>Followers</h3>
          {Array.isArray(followersList) && followersList.length > 0 ? (
            followersList.map((follower, idx) => (
              <Link
              key={follower.id}
              href={`/Profile?id=${follower.id}`}
              >
              <div key={idx} className="modalUserItem">
                <img
                  src={`http://localhost:8080/Image/Users/${follower.avatar}`}
                  className="modalAvatar"
                />
                <span>{follower.nickname || `${follower.first_name} ${follower.last_name}`}</span>
              </div>
              </Link>
            ))
          ) : (
            <p>No followers found.</p>
          )}
        </div>
      </div>
    )}

    {showFollowingModal && (
      <div className="modalOverlay" onClick={() => setShowFollowingModal(false)}>
        <div className="modalContent" onClick={(e) => e.stopPropagation()}>
          <h3>Following</h3>
          {Array.isArray(followingList) && followingList.length > 0 ? (
            followingList.map((followed, idx) => (
             <Link 
             key={followed.id}
             href={`/Profile?id=${followed.id}`}>
             <div key={idx} className="modalUserItem">
                <img
                  src={`http://localhost:8080/Image/Users/${followed.avatar}`}
                  className="modalAvatar"
                />
                <span>{followed.nickname || `${followed.first_name} ${followed.last_name}`}</span>
              </div>
              </Link>
            ))
          ) : (
            <p>No following users found.</p>
          )}
        </div>
      </div>
    )}
       </div>
       );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProfilePageContent />
    </Suspense>
  );
}

