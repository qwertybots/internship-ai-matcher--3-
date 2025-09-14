"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Star, ThumbsUp, ThumbsDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface FeedbackDialogProps {
  internshipId: string
  internshipTitle: string
  onFeedbackSubmit?: (feedback: FeedbackData) => void
  children: React.ReactNode
}

interface FeedbackData {
  rating: number
  isHelpful: boolean | null
  feedbackText: string
}

export default function FeedbackDialog({
  internshipId,
  internshipTitle,
  onFeedbackSubmit,
  children,
}: FeedbackDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [isHelpful, setIsHelpful] = useState<boolean | null>(null)
  const [feedbackText, setFeedbackText] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (rating === 0) return

    setIsSubmitting(true)

    const feedbackData: FeedbackData = {
      rating,
      isHelpful,
      feedbackText: feedbackText.trim(),
    }

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          internshipId,
          ...feedbackData,
        }),
      })

      if (response.ok) {
        onFeedbackSubmit?.(feedbackData)
        setIsOpen(false)
        // Reset form
        setRating(0)
        setIsHelpful(null)
        setFeedbackText("")
      }
    } catch (error) {
      console.error("Failed to submit feedback:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-sm border-purple-200">
        <DialogHeader>
          <DialogTitle className="text-purple-900">Rate this recommendation</DialogTitle>
          <DialogDescription className="text-purple-700">
            Help us improve our AI recommendations for {internshipTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Star Rating */}
          <div className="space-y-2">
            <Label className="text-purple-900 font-medium">Overall Rating</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={cn("p-1 rounded transition-colors", "hover:bg-purple-100")}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={cn(
                      "h-6 w-6 transition-colors",
                      hoveredRating >= star || rating >= star ? "fill-yellow-400 text-yellow-400" : "text-gray-300",
                    )}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-sm text-purple-600">
                {rating === 1 && "Poor match"}
                {rating === 2 && "Fair match"}
                {rating === 3 && "Good match"}
                {rating === 4 && "Great match"}
                {rating === 5 && "Excellent match"}
              </p>
            )}
          </div>

          {/* Helpful/Not Helpful */}
          <div className="space-y-2">
            <Label className="text-purple-900 font-medium">Was this recommendation helpful?</Label>
            <div className="flex gap-3">
              <Button
                type="button"
                variant={isHelpful === true ? "default" : "outline"}
                size="sm"
                onClick={() => setIsHelpful(true)}
                className={cn(
                  isHelpful === true
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "border-green-300 text-green-700 hover:bg-green-50",
                )}
              >
                <ThumbsUp className="h-4 w-4 mr-2" />
                Helpful
              </Button>
              <Button
                type="button"
                variant={isHelpful === false ? "default" : "outline"}
                size="sm"
                onClick={() => setIsHelpful(false)}
                className={cn(
                  isHelpful === false
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "border-red-300 text-red-700 hover:bg-red-50",
                )}
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                Not Helpful
              </Button>
            </div>
          </div>

          {/* Additional Comments */}
          <div className="space-y-2">
            <Label htmlFor="feedback-text" className="text-purple-900 font-medium">
              Additional Comments (Optional)
            </Label>
            <Textarea
              id="feedback-text"
              placeholder="Tell us what you liked or how we can improve this recommendation..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className="min-h-[80px] border-purple-200 focus:border-purple-400 focus:ring-purple-400"
              maxLength={500}
            />
            <p className="text-xs text-purple-600">{feedbackText.length}/500 characters</p>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            className="border-purple-300 text-purple-700 hover:bg-purple-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={rating === 0 || isSubmitting}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {isSubmitting ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { FeedbackDialog }
