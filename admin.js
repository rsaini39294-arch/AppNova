(function(){
 const cfg=window.APPNOVA_CONFIG||{},$=id=>document.getElementById(id);
 const ready=cfg.supabaseUrl&&cfg.supabaseAnonKey&&!cfg.supabaseUrl.includes("PASTE_")&&!cfg.supabaseAnonKey.includes("PASTE_");
 if(!ready){$("loginStatus").textContent="Setup required: add Supabase URL and anon key in config.js.";return;}
 const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
 let current=null;
 const status=(id,msg)=>$(id).textContent=msg;
 const show=async user=>{current=user;$("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");$("signedInAs").textContent="Signed in as "+user.email;
  const {data,error}=await db.from("app_settings").select("*").eq("id",1).single();
  if(error){status("saveStatus","Could not load settings: "+error.message);return;}
  $("f_name").value=data.app_name||"";$("f_tagline").value=data.tagline||"";$("f_developer").value=data.developer_name||"";$("f_email").value=data.contact_email||"";
  $("f_version").value=data.version||"";$("f_updated").value=data.updated_date||"";$("f_description").value=data.description||"";
  $("f_features").value=(data.features||[]).join("\n");$("f_releaseTitle").value=data.release_title||"";$("f_releaseNotes").value=data.release_notes||"";
  renderShots(data.screenshots||[]);
 };
 const renderShots=urls=>{const box=$("currentScreenshots");box.replaceChildren();urls.forEach((url,i)=>{const wrap=document.createElement("div");wrap.className="shot-wrap";const img=document.createElement("img");img.src=url;img.alt="Screenshot "+(i+1);const btn=document.createElement("button");btn.type="button";btn.className="remove-shot";btn.textContent="Remove";btn.onclick=()=>{const arr=urls.filter((_,n)=>n!==i);saveScreenshots(arr);};wrap.append(img,btn);box.append(wrap);});};
 async function saveScreenshots(urls){const {error}=await db.from("app_settings").update({screenshots:urls}).eq("id",1);if(error)status("saveStatus",error.message);else{status("saveStatus","Screenshot list updated.");renderShots(urls);}}
 $("loginForm").addEventListener("submit",async e=>{e.preventDefault();status("loginStatus","Signing in…");const {data,error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){status("loginStatus",error.message);return;}await show(data.user);});
 $("logoutButton").onclick=async()=>{await db.auth.signOut();$("dashboard").classList.add("hidden");$("loginPanel").classList.remove("hidden");};
 $("settingsForm").addEventListener("submit",async e=>{e.preventDefault();status("saveStatus","Saving…");
  const updates={app_name:$("f_name").value.trim(),tagline:$("f_tagline").value.trim(),developer_name:$("f_developer").value.trim(),contact_email:$("f_email").value.trim(),version:$("f_version").value.trim(),updated_date:$("f_updated").value,description:$("f_description").value.trim(),features:$("f_features").value.split("\n").map(x=>x.trim()).filter(Boolean),release_title:$("f_releaseTitle").value.trim(),release_notes:$("f_releaseNotes").value.trim()};
  const {error}=await db.from("app_settings").update(updates).eq("id",1);if(error){status("saveStatus","Save failed: "+error.message);return;}
  const apk=$("apkFile").files[0];if(apk){const path="apk/"+Date.now()+"-"+apk.name.replace(/[^a-zA-Z0-9._-]/g,"_");const up=await db.storage.from("app-assets").upload(path,apk,{upsert:false,contentType:"application/vnd.android.package-archive"});if(up.error){status("saveStatus","Details saved, APK upload failed: "+up.error.message);return;}
   const url=db.storage.from("app-assets").getPublicUrl(path).data.publicUrl;const size=apk.size<1048576?(apk.size/1024/1024).toFixed(1)+" MB":(apk.size/1024/1024).toFixed(1)+" MB";
   const upd=await db.from("app_settings").update({apk_url:url,apk_size:size}).eq("id",1);if(upd.error){status("saveStatus","APK uploaded, but link update failed: "+upd.error.message);return;}
   $("apkFile").value="";
  }
  const imgs=Array.from($("imageFiles").files);if(imgs.length){const {data:old}=await db.from("app_settings").select("screenshots").eq("id",1).single();const urls=[...(old?.screenshots||[])];
   for(const file of imgs){const path="screenshots/"+Date.now()+"-"+Math.random().toString(36).slice(2)+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");const up=await db.storage.from("app-assets").upload(path,file,{upsert:false,contentType:file.type});if(up.error){status("saveStatus","Some images may not have uploaded: "+up.error.message);return;}urls.push(db.storage.from("app-assets").getPublicUrl(path).data.publicUrl);}
   const upd=await db.from("app_settings").update({screenshots:urls}).eq("id",1);if(upd.error){status("saveStatus","Images uploaded, but gallery update failed: "+upd.error.message);return;}$("imageFiles").value="";
  }
  status("saveStatus","Published successfully. Refresh the public website to see changes.");const {data}=await db.from("app_settings").select("screenshots").eq("id",1).single();renderShots(data?.screenshots||[]);
 });
 db.auth.getSession().then(async({data})=>{if(data.session)await show(data.session.user);});
})();