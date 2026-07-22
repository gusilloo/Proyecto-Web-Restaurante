import { usePedido } from "../../context/PedidoContext";


function MesaSelector() {


    const {
        mesa,
        seleccionarMesa
    } = usePedido();



    return (

        <section>

            <h2>
                Seleccionar mesa
            </h2>


            <button
                onClick={() => seleccionarMesa(1)}
            >
                Mesa 1
            </button>


            <button
                onClick={() => seleccionarMesa(2)}
            >
            Mesa 2
            </button>


            <button
                onClick={() => seleccionarMesa(3)}
            >
                Mesa 3
            </button>


            <button
                onClick={() => seleccionarMesa(4)}
            >
                Mesa 4
            </button>


            {
                mesa && (

                    <p>
                        Mesa seleccionada: {mesa}
                    </p>

                )
            }


        </section>

    );

}


export default MesaSelector;