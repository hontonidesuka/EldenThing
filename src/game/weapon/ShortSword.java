package game.weapon;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.items.PickUpAction;
import game.actor.Player;
import game.actor.attributes.AdditionalAttributes;
import game.weapon.weaponart.WeaponArt;

public class ShortSword extends WeaponItem {
    private Player player;

    public ShortSword(Player player, WeaponArt weaponArt){
        super("Short sword", '!', 100, "stabs", 75, weaponArt);
        this.player = player;
    }

    @Override
    public String toString(){
        return "Short sword";
    }

    /**
     * Create and return an action to pick this Item up.
     * If this Item is not portable, returns null.
     *
     * @return a new PickUpItemAction if this Item is portable, null otherwise.
     */
    @Override
    public PickUpAction getPickUpAction(Actor actor) {
        if(player.getAttribute(AdditionalAttributes.STRENGTH) >= 10){
            if(portable)
                return new PickUpAction(this);
        }
        else{
            display.println("Strength too low! Cannot pick up short sword");
        }
        return null;
    }

}
