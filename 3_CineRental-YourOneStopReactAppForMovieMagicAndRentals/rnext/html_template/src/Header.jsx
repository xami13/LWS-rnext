import Logo from "../../src/assets/logo.svg";
import Ring from "../../src/assets/ring.svg";
import Moon from "../../src/assets/icons/moon.svg";
import shoppingCart from "../../src/assets/shopping-cart.svg";

export default function Header() {
    return (
        <>
            <header>
                <nav className="container flex items-center justify-between space-x-10 py-6">
                    <a href="index.html">
                        <img src={Logo} alt="Logo"/>
                    </a>

                    <ul className="flex items-center space-x-5">
                        <li>
                            <a className="bg-primary/20 dark:bg-primary/[7%] rounded-lg backdrop-blur-[2px] p-1 inline-block" href="#">
                                <img src={Ring} alt="Ring"/>
                            </a>
                        </li>
                        <li>
                            <a className="bg-primary/20 dark:bg-primary/[7%] rounded-lg backdrop-blur-[2px] p-1 inline-block" href="#">
                                <img src={Moon} width="24" height="24" alt="Moon" />
                            </a>
                        </li>
                        <li>
                            <a className="bg-primary/20 dark:bg-primary/[7%] rounded-lg backdrop-blur-[2px] p-1 inline-block" href="#">
                                <img src={shoppingCart} width="24" height="24" alt="shoppingCart" />
                            </a>
                        </li>
                    </ul>
                </nav>
            </header>
        </>
    );
}