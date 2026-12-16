import styles from "./Slide.module.css";

interface SlideProps {
  title: string;
  author: string;
  image: string;
  alt: string;
  isPriority?: boolean;
}

export default function Slide({ title, author, image, alt, isPriority }: SlideProps) {
  const src = `/assets/images/carousel/${image}`;

  return (
    <figure>
      <picture className={styles.picture}>
        <source srcSet={`${src}.avif`} type="image/avif" />
        <img
          src={`${src}.webp`}
          alt={alt}
          loading={isPriority ? "eager" : "lazy"}
          fetchPriority={isPriority ? "high" : "auto"}
          decoding="async"
          className={styles.image}
        />
      </picture>

      <figcaption className={styles.caption}>
        {title}, <span className={styles.credit}>by {author}</span>
      </figcaption>
    </figure>
  );
}
