"use client";

import * as React from "react"
import { motion, HTMLMotionProps } from "framer-motion"
import { cn } from "@/lib/utils"

interface CardProps extends HTMLMotionProps<"div"> {
    gradient?: boolean
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, children, gradient, ...props }, ref) => {
        return (
            <motion.div
                ref={ref}
                className={cn(
                    "glass rounded-xl p-6 text-card-foreground shadow-sm",
                    gradient && "bg-gradient-to-br from-white/5 to-white/0",
                    className
                )}
                {...props}
            >
                {children}
            </motion.div>
        )
    }
)
Card.displayName = "Card"

export { Card }
