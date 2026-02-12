import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerUser, setSession } from "@/lib/productivity-storage";
import { toast } from "@/hooks/use-toast";

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const user = registerUser(name, email, password);

    if (!user) {
      toast({ title: "E-mail já cadastrado", variant: "destructive" });
      return;
    }

    setSession(user.id);
    toast({ title: "Conta criada com sucesso" });
    navigate("/dashboard");
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-white/10 bg-slate-950/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-2xl">Criar conta</CardTitle>
          <CardDescription>Comece a organizar projetos, tarefas e problemas.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            <Button className="w-full min-h-11" type="submit">Criar conta</Button>
            <p className="text-sm text-muted-foreground text-center">
              Já tem conta? <Link className="text-primary underline" to="/login">Entrar</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
};

export default Register;
