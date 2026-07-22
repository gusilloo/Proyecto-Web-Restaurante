import Navbar from "./Navbar";


function PrivateLayout({ children }) {


    return (

        <>

            <Navbar />


            <main>

                {children}

            </main>


        </>

    );

}


export default PrivateLayout;