import { memo } from "react";
import { EffectFade, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { GalleryImage } from "../../types/imgTypes";

type SliderProps = {
  imgs: GalleryImage[];
};

function Slider({ imgs }: SliderProps) {
  return (
    <Swiper
      spaceBetween={30}
      effect={"fade"}
      navigation={true}
      pagination={{
        clickable: true,
      }}
      modules={[EffectFade, Navigation, Pagination]}
      className="h-80 min-h-[320px] w-full md:h-full "
    >
      {imgs.map((img) => (
        <SwiperSlide key={img.pk} className="h-full w-full">
          <img
            src={img.img}
            alt=""
            className="block h-full w-full object-cover"
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

export default memo(Slider);
