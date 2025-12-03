"use client"

import type React from "react"
import { Heart, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { api } from "@/services/api"
import { Badge } from "@/components/ui/badge"

interface ProductCardProps {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  isOnSale?: boolean
  views?: number
}

export function ProductCard({ id, name, price, originalPrice, image, isOnSale }: ProductCardProps) {
  const router = useRouter()

  const formatPrice = (price: number) => {
    if (typeof price !== "number" || isNaN(price)) return "R$ 0,00"
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(price)
  }

  // Unifiquei a lógica: tanto o clique no card quanto no botão levam ao detalhe
  const handleNavigateToDetail = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    
    // Registra visualização (fire-and-forget)
    api.patch(`/produtos/${id}/visualizar`).catch(() => {})
    
    // Navega para a página de detalhes para escolher tamanho
    router.push(`/produtos/${id}`)
  }

  if (!id || !name) return null

  // Lógica para exibir preço original riscado apenas se fizer sentido
  const showOriginalPrice = (originalPrice || 0) > price && (originalPrice || 0) > 0;

  return (
    <Card
      className="product-card group overflow-hidden border-border/50 bg-card hover:border-primary/20 transition-all duration-500 cursor-pointer relative"
      onClick={() => handleNavigateToDetail()}
    >
      <div className="relative aspect-square overflow-hidden bg-muted/30">
        <img
          src={image || "/placeholder.svg"}
          alt={name}
          className="w-full h-full mx-auto object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 text-muted-foreground hover:text-primary bg-white/90 dark:bg-black/90 hover:bg-white dark:hover:bg-black backdrop-blur-sm h-9 w-9 rounded-full border border-border/20 opacity-0 group-hover:opacity-100 transition-all duration-300"
          onClick={(e) => { e.stopPropagation(); console.log("Favoritos em breve"); }}
        >
          <Heart className="h-4 w-4" />
        </Button>

        <div className="absolute top-3 left-3 flex flex-col gap-2">
            {isOnSale && (
            <Badge className="bg-primary text-primary-foreground px-2 py-0.5 text-xs font-light tracking-wide rounded-sm w-fit">
                OFERTA
            </Badge>
            )}
        </div>
      </div>

      <CardContent className="p-4 md:p-5">
        <h3 className="font-light text-foreground mb-3 line-clamp-2 text-sm md:text-base leading-relaxed tracking-wide hover:text-primary transition-colors duration-200">
          {name}
        </h3>

        <div className="flex items-baseline gap-2 mb-2">
          {/* AQUI: Aplicando a classe luxury-serif para a fonte Cormorant Garamond */}
          <span className="luxury-serif text-lg md:text-xl font-normal text-foreground font-serif">
            {formatPrice(price)}
          </span>
          
          {showOriginalPrice && (
            <span className="text-sm text-muted-foreground line-through font-light">
              {formatPrice(originalPrice!)}
            </span>
          )}
        </div>

        <p className="text-xs text-muted-foreground mb-4 font-light tracking-wide">
          ou 3x de {formatPrice(price / 3)} sem juros
        </p>

        <Button
          className="w-full btn-luxury text-xs md:text-sm font-light tracking-wider h-10"
          onClick={handleNavigateToDetail} // Agora redireciona para o produto
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Ver Opções
        </Button>
      </CardContent>
    </Card>
  )
}