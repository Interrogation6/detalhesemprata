"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Sparkles } from "lucide-react"

export function HeroBanner() {
  return (
    <section className="relative h-[500px] md:h-[600px] flex items-center justify-center overflow-hidden bg-linear-to-br from-background via-accent/10 to-background">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "url('/elegant-silver-jewelry-collection-banner.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="relative z-10 container mx-auto px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-sm tracking-widest text-muted-foreground uppercase">Coleção Exclusiva</span>
            <Sparkles className="h-5 w-5 text-primary" />
          </div>

          <h1 className="luxury-title text-4xl md:text-6xl lg:text-7xl text-foreground leading-tight">
            Elegância em Prata
          </h1>

          <p className="luxury-subtitle text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Descubra nossa coleção de semijoias em prata 925, onde sofisticação encontra qualidade excepcional
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/produtos">
              <Button size="lg" className="btn-luxury px-8 h-12 text-sm tracking-wider">
                Explorar Coleção
              </Button>
            </Link>
            <Link href="/produtos?category=novidades">
              <Button
                size="lg"
                variant="outline"
                className="px-8 h-12 text-sm tracking-wider border-border/50 hover:bg-accent/50 bg-transparent"
              >
                Ver Novidades
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-background to-transparent" />
    </section>
  )
}
