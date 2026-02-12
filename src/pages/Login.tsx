import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginUser } from "@/lib/productivity-storage";
import { toast } from "@/hooks/use-toast";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const hasSession = localStorage.getItem("habity_productivity_session_v1");
    if (hasSession) navigate("/dashboard");
  }, [navigate]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const user = loginUser(email, password);

    if (!user) {
      toast({
        title: "Login inválido",
        description: "Confira e-mail e senha no modo demo.",
        variant: "destructive",
      });
      return;
    }

    toast({ title: `Bem-vindo, ${user.name}!` });
    navigate("/dashboard");
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-white/10 bg-slate-950/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-2xl">Entrar no Habity Flow</CardTitle>
          <CardDescription>Organize sua rotina estilo Trello em segundos.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            <Button className="w-full min-h-11" type="submit">Entrar</Button>
            <p className="text-sm text-muted-foreground text-center">
              Sem conta? <Link className="text-primary underline" to="/register">Criar conta</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
};

export default Login;
