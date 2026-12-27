import { useContext } from "react";

import { useState } from "react";

import PropTypes from "prop-types";
import { getImgUrl } from "../utils/cine-utility";
import Rating from "./Rating";

import MovieDetailsModal from "./MovieDetailsModal";
import { MovieContext } from "../context";
import { toast } from "react-toastify";
import Tag from "../assets/tag.svg";

export default function MovieCard({ movie }) {
    const [showModal, setShowModal] = useState(false);
    const [selectedMovie, setSelectedMovie] = useState(null);

    const { state, dispatch } = useContext(MovieContext);

    function handleAddToCart(event, movie){
        event.stopPropagation();
        console.log(state.cartData);
        // console.log(movie)
        const found = state.cartData.find((item) => {
            return item.id === movie.id;
        })

        if(!found) {
            dispatch({
                type: "ADD_TO_CART",
                payload: {
                    ...movie,
                },
            });
            toast.success(`Added "${movie.title}" to cart!`);
        } else {
            toast.error(`The movie "${movie.title}" has been added to the cart already!`);
        }
    }

    function handleModalClose() {
        setSelectedMovie(null);
        setShowModal(false);
    }

    function handleMovieSelection(movie) {
        setSelectedMovie(movie);
        setShowModal(true);
    }

    return (
        <>
            {showModal && <MovieDetailsModal 
                movie={selectedMovie}
                onClose={handleModalClose}
                onCartAdd={handleAddToCart}
            />}
            <figure
                className="p-4 border border-black/10 shadow-sm dark:border-white/10 rounded-xl flex flex-col"
            >
                <div className="cursor-pointer flex flex-col flex-1" onClick={() => handleMovieSelection(movie)}>
                <img className="w-full aspect-[2/3] object-cover" src={getImgUrl(movie.cover)} alt={movie.title} />
                <figcaption className="pt-4 flex flex-col flex-1">
                    <h3 className="text-xl mb-1">{movie.title}</h3>
                    <p className="text-[#575A6E] text-sm mb-2">{movie.genre}</p>
                    <div className="flex items-center space-x-1 mb-5">
                        <Rating value={movie.rating} />
                    </div>
                    <button
                        type="button"
                        className="mt-auto w-full bg-primary rounded-lg py-2 px-5 flex items-center justify-center gap-2 text-[#171923] font-semibold text-sm"
                        onClick={(e) => handleAddToCart(e, movie)}
                    >
                        <img src={Tag} alt="" />
                        <span>${movie.price} | Add to Cart</span>
                    </button>
                </figcaption>
                </div>
            </figure>
        </>
    );
}

MovieCard.propTypes = {
  movie: PropTypes.shape({
    id: PropTypes.string.isRequired,
    cover: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    genre: PropTypes.string.isRequired,
    rating: PropTypes.number.isRequired,
    price: PropTypes.number.isRequired,
  }).isRequired,
};