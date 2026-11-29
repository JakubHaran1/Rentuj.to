import { memo, useMemo, useState } from "react";
import { EffectFade, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { GalleryImage } from "../../types/imgTypes";

import Lightbox from "yet-another-react-lightbox";
type SliderProps = {
  imgs: GalleryImage[];
};

function Slider({ imgs }: SliderProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const toggleOpen = (state: boolean) => () => setOpen(state);

  const sliderImg = useMemo(
    () => imgs.map((img) => ({ src: img.img })),
    [imgs],
  );

  const updateIndex =
    (when: boolean) =>
    ({ index: current }: { index: number }) => {
      if (when === open) {
        setIndex(current);
      }
    };
  return (
    <>
      <Swiper
        loop={imgs.length > 1}
        spaceBetween={30}
        effect={"fade"}
        navigation={true}
        pagination={{
          clickable: true,
        }}
        onSlideChange={(swiper) => {
          setIndex(swiper.realIndex);
        }}
        modules={[EffectFade, Navigation, Pagination]}
        className="h-80 min-h-[320px] w-full md:h-full "
      >
        {imgs.map((img) => (
          <SwiperSlide key={img.pk} className="h-full w-full">
            <img
              src={img.img}
              alt=""
              onClick={toggleOpen(true)}
              className="w-full h-[500px] object-cover object-center"
            />
          </SwiperSlide>
        ))}
      </Swiper>
      <Lightbox
        open={open}
        close={toggleOpen(false)}
        index={index}
        slides={sliderImg}
        on={{ view: updateIndex(true) }}
        animation={{ fade: 0 }}
        controller={{ closeOnPullDown: true, closeOnBackdropClick: true }}
      />
    </>
  );
}

export default memo(Slider);
