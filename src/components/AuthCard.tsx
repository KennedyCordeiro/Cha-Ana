"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Home, Lock, Phone, Sparkles, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPhone, normalizePhone } from "@/lib/utils";
import type { AuthSession } from "@/types/auth";

interface AuthCardProps {
  onLogin: (session: AuthSession) => void;
}

const ADMIN_PASSWORD = "Cordeirorocha2027";

export function AuthCard({ onLogin }: AuthCardProps) {
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const digits = normalizePhone(guestPhone);

    if (trimmedName.split(/\s+/).length < 2 || trimmedName.length < 4) {
      toast.error("Por favor, informe seu Nome e Sobrenome.");
      return;
    }

    if (digits.length < 10) {
      toast.error("Por favor, informe um WhatsApp válido com DDD.");
      return;
    }

    onLogin({
      role: "guest",
      name: trimmedName,
      phone: formatPhone(digits),
      loggedInAt: new Date().toISOString(),
    });
    toast.success(`Bem-vindo(a), ${trimmedName.split(" ")[0]}!`);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword !== ADMIN_PASSWORD) {
      toast.error("Senha de administrador incorreta.");
      return;
    }

    onLogin({
      role: "admin",
      loggedInAt: new Date().toISOString(),
    });
    toast.success("Acesso administrativo liberado.");
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[#C86D51]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-28 h-80 w-80 rounded-full bg-[#5B7065]/12 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6DFD5] bg-white shadow-xs">
            <Home className="h-7 w-7 text-[#5B7065]" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1 text-xs font-medium tracking-wider text-[#C86D51] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Chá de Casa Nova Ana Lucia
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#2D2A26] sm:text-3xl">
            Lista de Presentes
          </h1>
          <p className="mt-1.5 text-sm text-[#706A63]">
            Identifique-se para escolher um presente com carinho.
          </p>
        </div>

        <Card className="border-[#E6DFD5] bg-white/95 shadow-sm backdrop-blur-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Acesso à Lista</CardTitle>
            <CardDescription>
              Entre como convidado ou acesse o painel administrativo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="guest" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="guest">Convidado</TabsTrigger>
                <TabsTrigger value="admin">Sou Administrador</TabsTrigger>
              </TabsList>

              <TabsContent value="guest">
                <form onSubmit={handleGuestSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="guest-name"
                      className="text-xs font-medium text-[#5B554E]">
                      Nome e Sobrenome
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                      <Input
                        id="guest-name"
                        type="text"
                        placeholder="Ex: Maria Oliveira"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="pl-10"
                        autoComplete="name"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="guest-phone"
                      className="text-xs font-medium text-[#5B554E]">
                      Telefone (WhatsApp)
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                      <Input
                        id="guest-phone"
                        type="tel"
                        inputMode="numeric"
                        placeholder="(00) 00000-0000"
                        value={guestPhone}
                        onChange={(e) =>
                          setGuestPhone(formatPhone(e.target.value))
                        }
                        className="pl-10"
                        autoComplete="tel"
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" size="lg">
                    Acessar Lista
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="admin">
                <form onSubmit={handleAdminSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password"
                      className="text-xs font-medium text-[#5B554E]">
                      Senha do Administrador
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                      <Input
                        id="admin-password"
                        type="password"
                        placeholder="Digite a senha"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="terracotta"
                    className="w-full"
                    size="lg">
                    Entrar no Painel
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
