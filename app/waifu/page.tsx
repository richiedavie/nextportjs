import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import FlowingMenu from "@/components/ui/FlowingMenu";
import GradientASCII from "@/components/ui/GradientASCII";
import Folder from "@/components/ui/Folder";

export const metadata: Metadata = {
  title: "Waifu — my port",
  description: "Waifu page.",
};

const items = [
  {
    link: "#",
    text: "This is Just",
    image:
      "https://i.pinimg.com/736x/27/07/0a/27070aa72127b5df5aa673383a588251.jpg",
  },
  {
    link: "#",
    text: "The waifu list",
    image:
      "https://i.pinimg.com/736x/0e/b5/cf/0eb5cfd628daf3094ee718a26b623674.jpg",
  },
  {
    link: "#",
    text: "That I love",
    image:
      "https://i.pinimg.com/736x/36/fa/b5/36fab5903f9d964862f1698944f49174.jpg",
  },
  {
    link: "#",
    text: "So it's basically nothing",
    image:
      "https://i.pinimg.com/736x/6e/46/25/6e46253bb5461cac7553afc6d4150fb8.jpg",
  },
];

const folderItems = [
  {
    image:
      "https://i.pinimg.com/736x/8d/d9/07/8dd907925c052eb84cc13df49ca028fe.jpg",
    title: "Waifu 1",
  },
  {
    image:
      "https://i.pinimg.com/736x/58/89/b4/5889b40903666bcf46ca5ea9751c52b6.jpg",
    title: "Waifu 2",
  },
  {
    image:
      "https://i.pinimg.com/736x/e6/cc/61/e6cc616aef6bb697e9066fb21433bc18.jpg",
    title: "Waifu 3",
  },
  {
    image:
      "https://i.pinimg.com/1200x/96/49/82/964982032292a6ab1fb142b91ef997a2.jpg",
    title: "Waifu 4",
  },
  {
    image:
      "https://i.pinimg.com/736x/79/ed/ab/79edab921252a6d1d205c04bdeebd297.jpg",
    title: "Waifu 5",
  },
  {
    image:
      "https://i.pinimg.com/1200x/8d/77/e8/8d77e8f9b2027e4bf276294908c5b574.jpg",
    title: "Waifu 6",
  },
];

export default function WaifuPage() {
  return (
    <>
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#050505]">
        <GradientASCII
          colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
        />
      </div>

      <SiteHeader showThemeToggle={false} />
      <main className="relative z-10 flex-1 flex flex-col w-full pt-20 sm:pt-24 pb-12 sm:pb-16 overflow-x-clip">
        <div className="relative w-full h-[clamp(380px,64dvh,560px)] md:h-[calc(100dvh-7rem)] md:min-h-[600px]">
          <FlowingMenu
            items={items}
            speed={60}
            stretch={0.6}
            magnet={0.25}
            followCursor={0.4}
            textColor="#ffffff"
            bgColor="transparent"
            marqueeBgColor="#ffffff"
            marqueeTextColor="#050505"
            borderColor="rgba(255, 255, 255, 0.14)"
          />
        </div>

        <section className="w-full py-28 sm:py-36 px-4 sm:px-6 min-h-[540px] flex items-center justify-center">
          <Folder
            label="Projects"
            items={folderItems}
            color="#3d8bff"
            size={1.45}
            theme="dark"
          />
        </section>
      </main>
    </>
  );
}
