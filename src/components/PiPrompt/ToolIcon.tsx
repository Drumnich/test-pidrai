import React from "react";
import { cn } from "@/lib/utils";
import {
  Image as ImageIcon,
  FileText,
  Music,
  Video,
  Globe,
  Wrench,
  Bot,
  Monitor,
} from "lucide-react";

interface ToolIconProps extends React.SVGProps<SVGSVGElement> {
  name?: string;
  className?: string;
}

const ToolIcon: React.FC<ToolIconProps> = ({ name, className, ...rest }) => {
  const lower = (name || "").toLowerCase();

  let Icon = Wrench;
  if (/suno/.test(lower)) Icon = Music;
  else if (/midjourney|dall|image|art|stable/.test(lower)) Icon = ImageIcon;
  else if (/runway|video|clip/.test(lower)) Icon = Video;
  else if (/chatgpt|gpt|claude|ai|write|text|copy/.test(lower)) Icon = Bot;
  else if (/webflow|framer|wix|web|site/.test(lower)) Icon = Globe;
  else if (/slides|ppt|presentation|gamma/.test(lower)) Icon = Monitor;
  else if (/doc|notion|document|report/.test(lower)) Icon = FileText;

  return <Icon className={cn("h-4 w-4", className)} aria-hidden="true" {...rest} />;
};

export default ToolIcon;
