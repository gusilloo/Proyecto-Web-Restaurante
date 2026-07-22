import { usePedido } from "../../context/PedidoContext";


function PlatoSelector() {


    const {
        platos,
        agregarPlato
    } = usePedido();



    return (

        <section>

            <h2>
                Seleccionar platos
            </h2>


            <button
                onClick={() => agregarPlato("Hamburguesa")}
            >
                Hamburguesa
            </button>


            <button
                onClick={() => agregarPlato("Pizza")}
            >
                Pizza
            </button>


            <button
                onClick={() => agregarPlato("Ceviche")}
            >
                Ceviche
            </button>



            {
                platos.length > 0 && (

                    <div>

                        <h3>
                            Platos agregados:
                        </h3>


                        <ul>

                            {
                                platos.map((plato, index) => (

                                    <li key={index}>
                                        {plato}
                                    </li>

                                ))
                            }

                        </ul>

                    </div>

                )
            }


        </section>

    );

}


export default PlatoSelector;