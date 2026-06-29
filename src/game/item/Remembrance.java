package game.item;

import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.items.Item;

/**
 * Abstract class for Remembrance.
 * Remembrance is an item that can be picked up by the player.
 * Remembrance can be traded with Suspicious Trader.
 * Created by:
 * @author Rebecca Lim
 */

public abstract class Remembrance extends Item {

    /**
     * Constructor.
     * @param name name of the remembrance
     */
    public Remembrance(String name){
        super(name, '*', true);
    }
}
