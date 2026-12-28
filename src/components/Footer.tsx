import { motion, type HTMLMotionProps } from "framer-motion";

export default function Footer({ className = "", ...props }: HTMLMotionProps<"footer">) {
  return (
    <motion.footer
      className={`absolute bottom-8 font-mono text-[9px] tracking-[0.2em] text-theme-text pointer-events-none select-none ${className}`}
      {...props}
    >
      © {new Date().getFullYear()} CHERIF BOUABDALLAH
    </motion.footer>
  );
}
