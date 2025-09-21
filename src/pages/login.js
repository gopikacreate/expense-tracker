import { auth, provider } from "../lib/firebase";
import { signInWithPopup } from "firebase/auth";
import { useRouter } from "next/router";

export default function Login() {
  const router = useRouter();

  const handleLogin = async () => {
    await signInWithPopup(auth, provider);
    router.push("/");
  };

  return (
    <div style={{ display:"flex",justifyContent:"center",alignItems:"center",height:"100vh" }}>
      <button 
        onClick={handleLogin} 
        style={{ padding:"12px 20px", background:"var(--gradient)", color:"white", border:"none", borderRadius:"8px" }}
      >
        Sign in with Google
      </button>
    </div>
  );
}
