import React from "react";

export default function Strip2() {
  return (
    <div className='w-full h-50 bg-[url("/bg-strip.png")] bg-cover bg-bottom relative'>
      <div className="pointer-events-none absolute bg-linear-to-b from-(--color-background) to-(--color-text-main) z-10"></div>
    </div>
  );
}
