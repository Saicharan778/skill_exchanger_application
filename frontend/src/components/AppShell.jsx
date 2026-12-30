
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Bell, BookOpen, CalendarDays, ChevronDown, Compass, GraduationCap, LayoutDashboard, LogOut, Menu, MessageCircle, Search, Settings, Sparkles, Star, UserRound, Users, X, Send, Layers } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { notificationApi } from "../services/features";
const links = [
  ["Dashboard","/dashboard",LayoutDashboard],["Discover Skills","/discover",Compass],["Smart Matching","/matching",Sparkles],["My Skills","/my-skills",BookOpen],["Learning Goals","/learning-goals",GraduationCap],["Exchange Requests","/requests",Send],["Chat","/chat",MessageCircle],["Meetings","/meetings",CalendarDays],["Reviews","/reviews",Star],["Portfolio","/portfolio",Layers]
];
export default function AppShell({children}) {
 const {user,signOut}=useAuth(); const [open,setOpen]=useState(false); const [menu,setMenu]=useState(false); const [unreadCount,setUnreadCount]=useState(0); const navigate=useNavigate();
 useEffect(()=>{
  let active=true;
  const loadUnread=async()=>{try{const result=await notificationApi.unreadCount();if(active)setUnreadCount(result.unreadCount||0);}catch(error){console.error("Unable to load notification count:",error);}};
  loadUnread();
  const timer=setInterval(loadUnread,30000);
  return ()=>{active=false;clearInterval(timer);};
 },[]);
 const logout=async()=>{await signOut();navigate("/signin");};
 const name=user?.fullName||user?.username||"Learner";
 return <div className="app-frame">
  <aside className={`sidebar ${open?"sidebar-open":""}`}>
   <div className="brand"><span className="brand-mark"><GraduationCap size={21}/></span><b>Skill Exchanger</b><button className="mobile-close" onClick={()=>setOpen(false)}><X/></button></div>
   <div className="nav-label">WORKSPACE</div>
   <nav>{links.map(([label,path,Icon])=><NavLink key={path} to={path} onClick={()=>setOpen(false)} className={({isActive})=>`nav-link ${isActive?"active":""}`}><Icon size={17}/><span>{label}</span></NavLink>)}</nav>
   <div className="sidebar-bottom"><div className="help-card"><Sparkles size={17}/><b>Grow together</b><p>Share what you know. Learn something new.</p></div><button className="nav-link logout-link" onClick={logout}><LogOut size={17}/>Log out</button></div>
  </aside>
  <main className="main-area">
   <header className="topbar"><button className="mobile-menu" onClick={()=>setOpen(true)}><Menu/></button><div className="topbar-context">Your learning community</div><div className="top-actions">
    <button className="icon-button notification-button" title="Notifications" aria-label="Notifications" onClick={()=>navigate("/notifications")} style={{position:"relative"}}><Bell size={19}/>{unreadCount>0&&<span className="notification-count" style={{position:"absolute",top:-6,right:-6,minWidth:17,height:17,borderRadius:999,background:"#e5486d",color:"white",fontSize:10,fontWeight:700,display:"grid",placeItems:"center",padding:"0 4px"}}>{unreadCount>99?"99+":unreadCount}</span>}</button>
    <button className="profile-trigger" onClick={()=>setMenu(!menu)}>{user?.profileImage?<img src={user.profileImage} alt=""/>:<span className="avatar-small">{name[0]?.toUpperCase()}</span>}<span>{name}</span><ChevronDown size={15}/></button>
    {menu&&<div className="profile-menu"><button onClick={()=>{setMenu(false);navigate("/profile")}}><UserRound size={16}/> My profile</button><button onClick={()=>{setMenu(false);navigate("/settings")}}><Settings size={16}/> Settings</button><button onClick={logout}><LogOut size={16}/> Log out</button></div>}
   </div></header>
   <div className="page-content">{children}</div>
  </main>
  {open&&<button className="mobile-scrim" onClick={()=>setOpen(false)} aria-label="Close navigation"/>}
 </div>
}
