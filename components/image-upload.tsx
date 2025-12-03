"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react"
import { api } from "@/services/api"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

interface ImageUploadProps {
  value: string
  onChange: (url: string) => void
  disabled?: boolean
}

export function ImageUpload({ value, onChange, disabled }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validação simples de tamanho (10MB)
    if (file.size > 10 * 1024 * 1024) {
        toast({
            title: "Arquivo muito grande",
            description: "O tamanho máximo permitido é 10MB.",
            variant: "destructive"
        })
        return
    }

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      // Chama o endpoint que criamos no Java
      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      // O backend retorna a URL completa em texto plano
      const imageUrl = response.data
      onChange(imageUrl)
      
      toast({
        title: "Sucesso",
        description: "Imagem enviada com sucesso.",
      })
    } catch (error) {
      console.error("Erro no upload:", error)
      toast({
        title: "Erro",
        description: "Falha ao enviar imagem. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      // Limpa o input para permitir selecionar o mesmo arquivo se necessário
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleRemove = () => {
    onChange("")
  }

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileSelect}
        disabled={disabled || isUploading}
      />

      {value ? (
        <div className="relative w-full h-64 rounded-lg overflow-hidden border border-border group">
          {/* Usamos <img> normal ou Next/Image configurado para domínios externos */}
          <img 
            src={value} 
            alt="Imagem do produto" 
            className="w-full h-full object-contain bg-secondary/20"
          />
          <div className="absolute top-2 right-2">
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={handleRemove}
              disabled={disabled}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-64 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/10 transition-colors bg-secondary/5"
        >
            {isUploading ? (
                <div className="flex flex-col items-center text-muted-foreground">
                    <Loader2 className="h-10 w-10 animate-spin mb-2" />
                    <p>Enviando...</p>
                </div>
            ) : (
                <div className="flex flex-col items-center text-muted-foreground">
                    <ImageIcon className="h-10 w-10 mb-2" />
                    <p className="font-semibold">Clique para fazer upload</p>
                    <p className="text-xs">JPG, PNG (Max 10MB)</p>
                </div>
            )}
        </div>
      )}
    </div>
  )
}