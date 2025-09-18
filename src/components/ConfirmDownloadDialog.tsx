import React from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface ConfirmDownloadDialogProps {
  open: boolean
  message: string
  onConfirm: () => void
  onCancel: () => void
}

const ConfirmDownloadDialog: React.FC<ConfirmDownloadDialogProps> = ({
  open,
  message,
  onConfirm,
  onCancel,
}) => {
  return (
    <Dialog open={open} onOpenChange={val => !val && onCancel()}>
      <DialogContent className="max-w-sm bg-white dark:bg-gray-800 rounded-lg p-6">
        <p className="text-center text-base font-medium text-gray-900 dark:text-gray-100 mb-6">
          {message}
        </p>
        <div className="flex justify-center space-x-4">
          <Button
            size="sm"
            variant="ghost"
            className="text-red-600 hover:bg-red-100 dark:hover:bg-red-900"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            className="px-4 py-1"
            onClick={onConfirm}
          >
            Download
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ConfirmDownloadDialog