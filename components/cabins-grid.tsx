'use client'

import Image from 'next/image'
import { Heart, Users } from 'lucide-react'
import { Cabin, formatCOP } from '@/lib/data'

interface CabinsGridProps {
  cabins: Cabin[]
  onSelectCabin?: (cabin: Cabin) => void
}

export function CabinsGrid({ cabins, onSelectCabin }: CabinsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cabins.map((cabin) => (
        <div
          key={cabin.id}
          onClick={() => onSelectCabin?.(cabin)}
          className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-shadow cursor-pointer border border-border"
        >
          <div className="relative h-48 w-full bg-muted">
            <Image
              src={cabin.image}
              alt={cabin.name}
              fill
              className="object-cover"
            />
            <button className="absolute top-3 right-3 bg-white rounded-full p-2 hover:bg-accent transition-colors">
              <Heart className="w-5 h-5 text-destructive" />
            </button>
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-lg text-foreground mb-2">
              {cabin.name}
            </h3>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {cabin.description}
            </p>
            <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>Hasta {cabin.capacity} {cabin.capacity === 1 ? 'huésped' : 'huéspedes'}</span>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {cabin.amenities.slice(0, 3).map((amenity, i) => (
                  <span key={i} className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-baseline gap-1 mt-4 pt-4 border-t border-border">
              <span className="text-2xl font-bold text-primary">
                {formatCOP(cabin.price)}
              </span>
              <span className="text-sm text-muted-foreground">/ noche</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
